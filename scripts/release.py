"""Deploy a pushed CueCup main commit. Requires paramiko, ffmpeg and an existing SSH known_hosts entry."""
import argparse
import os
import pathlib
import shlex
import subprocess
import tempfile
import sys

import paramiko

ROOT = pathlib.Path(__file__).resolve().parents[1]


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser()
    parser.add_argument("--user", required=True)
    parser.add_argument("--host")
    parser.add_argument("--built", action="store_true", help="Test the current server image without rebuilding")
    parser.add_argument("--check", action="store_true", help="Test only, without replacing production")
    args = parser.parse_args()
    settings = dict(line.split("=", 1) for line in (ROOT / ".env").read_text().splitlines()
                    if "=" in line and not line.startswith("#"))
    revision = git("rev-parse", "HEAD")
    if git("status", "--porcelain") or git("ls-remote", "origin", "refs/heads/main").split()[0] != revision:
        raise SystemExit("Push a clean main revision before releasing.")
    path = settings["PATH"].removeprefix("~/")
    if not path or ".." in pathlib.PurePosixPath(path).parts:
        raise SystemExit("Invalid project path")
    with paramiko.SSHClient() as ssh:
        ssh.load_system_host_keys(str(pathlib.Path.home() / ".ssh/known_hosts"))
        ssh.connect(args.host or settings["HOST"], username=args.user, timeout=10,
                    password=settings["PASSWORD"].strip("'\""), allow_agent=False, look_for_keys=False)

        def run(command):
            _, stdout, _ = ssh.exec_command("set -eu; cd " + shlex.quote(path) + "; {\n" + command + "\n} 2>&1")
            for line in stdout:
                print(line.rstrip(), flush=True)
            if stdout.channel.recv_exit_status():
                raise SystemExit("Remote check failed")

        if not args.built:
            run(f"""test -z "$(git status --porcelain)"
git fetch origin main
test "$(git rev-parse FETCH_HEAD)" = {revision}
git merge --ff-only FETCH_HEAD
docker compose config --quiet
docker compose build web""")
        with tempfile.TemporaryDirectory() as tmp:
            video = pathlib.Path(tmp) / "sample.mp4"
            subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", "color=s=180x320:d=1",
                            "-c:v", "libx264", "-pix_fmt", "yuv420p", str(video)], check=True)
            sample = "/tmp/cc-" + os.urandom(12).hex() + ".mp4"
            with ssh.open_sftp() as sftp:
                sftp.put(str(video), sample)
        run(f"""test "$(git rev-parse HEAD)" = {revision}
name=cuecup-test-$$
trap 'docker rm -f "$name" >/dev/null 2>&1 || true; rm -f {sample}' EXIT
docker compose run -d --no-deps --name "$name" -e CUECUP_DATA=/tmp/test-data -e CUECUP_MEDIA=local -e PORT=3917 web
docker cp tests/prototype.mjs "$name":/app/test.mjs
docker cp tests/accounts.mjs "$name":/app/accounts.mjs
docker cp {sample} "$name":/tmp/sample.mp4
docker exec "$name" node -e 'const t=setInterval(async()=>{{try{{if((await fetch("http://127.0.0.1:3917/")).ok)process.exit(0)}}catch{{}}}},500);setTimeout(()=>process.exit(1),30000)'
docker exec "$name" node test.mjs /tmp/sample.mp4
docker exec "$name" node accounts.mjs""")
        if args.check:
            return
        run(f"""umask 077
mkdir -p ~/.cuecup-backups
backup=cuecup-web:rollback-$(date +%s)
docker tag "$(docker inspect -f '{{{{.Image}}}}' "$(docker compose ps -q web)")" "$backup"
docker compose exec -T web tar -C /app/data -czf - . > ~/.cuecup-backups/data-$(date +%s).tgz
verify() {{
  for route in / /shop /post /product/0 /orders; do
    curl -fsS --retry 3 --retry-all-errors --max-time 15 "https://cuecup.torvian.work$route" -o /dev/null || return 1
  done
}}
if docker compose up -d --no-deps --no-build --wait --wait-timeout 90 web && verify; then
  echo "Released {revision}. Previous image $backup"
else
  docker tag "$backup" cuecup-web:latest
  docker compose up -d --no-deps --no-build --force-recreate --wait web
  echo "Restored $backup"
  exit 1
fi""")


if __name__ == "__main__":
    main()
