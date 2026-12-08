"""Browser smoke test: python tests/face-controls.py APP_URL WEBDRIVER_URL"""

import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from time import monotonic, sleep
from urllib.error import HTTPError
from urllib.request import Request, urlopen

APP_URL, WEBDRIVER_URL = sys.argv[1:]


def request(path, payload=None, method=None):
    data = json.dumps(payload).encode() if payload is not None else None
    try:
        with urlopen(Request(WEBDRIVER_URL + path, data, {"Content-Type": "application/json"}, method=method), timeout=10) as response:
            return json.load(response)["value"]
    except HTTPError as error:
        raise AssertionError(json.load(error)["value"]["message"]) from error


def check_controls(width):
    session = request("/session", {"capabilities": {"alwaysMatch": {
        "browserName": "chrome",
        "goog:chromeOptions": {"args": ["--headless", f"--window-size={width},900"]},
    }}})["sessionId"]
    route = f"/session/{session}"

    def script(source):
        return request(route + "/execute/sync", {"script": source, "args": []})

    def wait(source):
        deadline = monotonic() + 5
        while monotonic() < deadline:
            if result := script(source):
                return result
            sleep(0.05)
        raise AssertionError(source)

    def click(label):
        element = wait(f"""
            return [...document.querySelectorAll('button, summary')]
                .find(el => el.getClientRects().length &&
                    (el.matches('summary') || !el.closest('details:not([open])')) &&
                    (el.ariaLabel || el.innerText.trim()) === {json.dumps(label)});
        """)
        request(route + "/element/" + next(iter(element.values())) + "/click", {})

    def apply_photo(path):
        element = wait("return document.querySelector('input[type=file]')")
        request(route + "/element/" + next(iter(element.values())) + "/value", {"text": str(path)})
        wait("return document.querySelector('img[alt=\"Selected face preview\"]')?.naturalWidth")
        click("Continue")
        click("Use this face")
        wait("return !document.querySelector('[role=dialog]')")

    face = 'document.querySelector(\'[aria-label="Stick Me character"] image\')'
    try:
        request(route + "/goog/cdp/execute", {"cmd": "Emulation.setDeviceMetricsOverride", "params": {
            "width": width, "height": 900, "deviceScaleFactor": 1, "mobile": width < 640,
        }})
        request(route + "/url", {"url": APP_URL})
        wait("return document.querySelector('astro-island:not([ssr])')")
        assert script("return window.innerWidth") == width
        assert not script(f"return {face}")
        assert not script("return document.body.innerText.includes('Reset character')")
        click("About")
        wait("return document.querySelector('[role=dialog]')?.innerText.includes('A face. A few lines.')")
        click("Close")
        wait("return document.activeElement.textContent.trim() === 'About'")
        with TemporaryDirectory() as scratch:
            photo = Path(scratch) / "face.png"
            photo.write_bytes((Path(__file__).resolve().parents[1] / "public/favicon.png").read_bytes())
            click("Add face")
            wait("return document.querySelector('[role=dialog]')?.innerText.includes('Add your face')")
            apply_photo(photo)
            first_face = wait(f"return {face}?.getAttribute('href')")

            wait("return document.querySelector('summary[aria-label=\"Face options: Change face\"] img')?.naturalWidth")
            wait("return document.activeElement.ariaLabel === 'Face options: Change face'")
            click("Face options: Change face")
            wait("return document.body.innerText.includes('Reset character')")
            click("Change face")
            wait("return document.body.innerText.includes('Change your face')")
            click("Close")
            wait("return !document.querySelector('[role=dialog]')")
            assert script(f"return {face}.getAttribute('href')") == first_face

            wait("return document.activeElement.ariaLabel === 'Face options: Change face'")
            assert not script("return document.body.innerText.includes('Reset character')")
            click("Face options: Change face")
            click("Change face")
            apply_photo(photo)
            wait(f"return {face}?.getAttribute('href') !== {json.dumps(first_face)} && !!{face}")

            if width < 640:
                click("Movement: Idle")
            click("Wave")
            click("Pause animation")
            click("Face options: Change face")
            click("Reset character")
            wait(f"return !{face}")
            wait("return document.body.innerText.includes('Add face') && !document.body.innerText.includes('Reset character')")
            wait("return document.activeElement.textContent.trim() === 'Add face'")
            wait("""return !!document.querySelector('button[aria-label="Pause animation"]') &&
                (document.querySelector('summary[aria-label="Movement: Idle"]') ||
                 [...document.querySelectorAll('button[aria-pressed=true]')].some(el => el.textContent.trim() === 'Idle'))""")
    finally:
        request(route, method="DELETE")


for viewport_width in (1440, 390):
    check_controls(viewport_width)
    print(f"Face controls passed at {viewport_width}px")
