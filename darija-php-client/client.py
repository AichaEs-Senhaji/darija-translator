import base64
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

URL = "http://localhost:8080/api/translator/translate"
USERNAME = "admin"
PASSWORD = "darija123"


def translate(text: str, source_lang: str = "English") -> dict:
    token = base64.b64encode(f"{USERNAME}:{PASSWORD}".encode("utf-8")).decode("ascii")
    payload = json.dumps(
        {"text": text, "sourceLang": source_lang},
        ensure_ascii=False,
    ).encode("utf-8")

    req = urllib.request.Request(
        URL,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": f"Basic {token}",
        },
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def speak_text(text: str) -> None:
    clean = (text or "").strip()
    if not clean:
        return

    if os.name == "nt":
        escaped = clean.replace("'", "''")
        ps_cmd = (
            "Add-Type -AssemblyName System.Speech; "
            "$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
            f"$synth.Speak('{escaped}');"
        )
        subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_cmd],
            check=False,
        )


def main() -> int:
    speak = "--speak" in sys.argv[1:]
    args = [arg for arg in sys.argv[1:] if arg != "--speak"]

    text = args[0] if len(args) > 0 else "Where is the market?"
    source_lang = args[1] if len(args) > 1 else "English"

    try:
        data = translate(text, source_lang)
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        print(f"Erreur HTTP {exc.code} : {body}", file=sys.stderr)
        return 1
    except urllib.error.URLError as exc:
        print(f"Erreur connexion : {exc.reason}", file=sys.stderr)
        return 1

    translated = str(data.get("translatedText", data))
    print(f"Texte source : {data.get('originalText', text)}")
    print(f"Langue       : {data.get('sourceLang', source_lang)}")
    print(f"Darija       : {translated}")

    if speak:
        speak_text(translated)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())