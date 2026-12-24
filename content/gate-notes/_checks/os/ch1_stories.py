"""The real situations Chapter 1 starts from (story scenes, drawn with _story.py).

    python3 content/gate-notes/_checks/os/ch1_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _story import Story  # noqa: E402


def phone():
    s = Story("os-story-phone", "Three apps, one phone",
              "Three things happen at once on your phone: a song plays, a message arrives, a photo is saved. Below them is the hardware they all need.", 380, 470)
    apps = [("song", "music", "Song"), ("msg", "chat", "Message"), ("pic", "camera", "Photo")]
    hw = [("cpu", "cpu", "CPU"), ("mem", "memory", "Memory"), ("dsk", "disk", "Storage"), ("spk", "speaker", "Speaker")]
    for i, (id, ic, l) in enumerate(apps):
        s.icon(id, ic, (150 + 170 * i, 50), (60 + 110 * i, 50), l)
    for i, (id, ic, l) in enumerate(hw):
        s.icon(id, ic, (110 + 140 * i, 300), (45 + 83 * i, 370), l, nr=24)
    s.box("os", (90, 150, 460, 56), (20, 180, 300, 60), "Operating system", size=16, hidden=True)
    for a, b in [("song", "cpu"), ("msg", "cpu"), ("pic", "cpu")]:
        s.arrow(f"d-{a}", a, b, hidden=True, tone="danger")
    for a, _, _ in apps:
        s.arrow(f"a-{a}", a, "os", hidden=True)
    for b, _, _ in hw:
        s.arrow(f"b-{b}", "os", b, hidden=True)
    s.text("say", (320, 365), (170, 445), "", size=15, weight="bold")
    s.step("Suppose the apps use the hardware directly. All three want the CPU at the same instant, and it can run only one of them.",
           cpu="danger", d_song="on", d_msg="on", d_pic="on", say="Everyone grabs at once")
    s.step("Say the song wins and never lets go. The message does not appear, the photo is not saved, and nobody has the right to interrupt the song.",
           d_msg="off", d_pic="off", song="accent", msg="muted", pic="muted", say="One app owns the phone")
    s.step("So we put one trusted program in between. Now the apps may only ask, and only the operating system touches the hardware.",
           d_song="off", os="on", song="ink", msg="ink", pic="ink", cpu="ink", a_song="on", a_msg="on", a_pic="on",
           b_cpu="on", b_mem="on", b_dsk="on", b_spk="on", say="Apps ask, the OS decides")
    s.step("It gives the CPU to the song for a few thousandths of a second: enough to prepare the next bit of sound for the speaker.",
           os="accent", song="accent", cpu="accent", spk="accent", say="Song's turn")
    s.step("Then it takes the CPU back and lends it to the message app, which draws the pop-up. The speaker is still playing the sound prepared a moment ago.",
           song="ink", msg="accent", say="Message's turn")
    s.step("While the slow storage writes the photo, the photo app needs no CPU at all. The OS lets it wait and runs the others.",
           msg="ink", pic="warning", dsk="warning", song="accent", say="Photo waits, others run")
    s.step("The turns change so fast that you see all three happening together. That is the main trick of an operating system: share quickly, and nobody notices the sharing.",
           song="success", msg="success", pic="success", os="success", cpu="success", mem="success", dsk="success", spk="success", say="It looks like everything at once")
    s.save()


SCENES = [phone]

if __name__ == "__main__":
    for f in SCENES:
        f()
    print(f"Chapter 1: {len(SCENES)} story scenes current")
