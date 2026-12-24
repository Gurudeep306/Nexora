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


def torch():
    s = Story("os-story-torch", "A faulty torch app meets the kernel",
              "Two apps run on one CPU: a torch with a bug, and your bank app. Between them and the hardware stands the kernel.", 380, 450)
    s.icon("torch", "phone", (110, 60), (75, 50), "Torch app")
    s.icon("bank", "bank", (530, 60), (265, 50), "Bank app")
    s.box("cpu", (240, 34, 160, 54), (110, 135, 120, 50), "CPU: user mode", size=14)
    s.box("os", (90, 185, 460, 56), (20, 235, 300, 56), "Kernel", size=16)
    s.icon("disk", "disk", (190, 305), (75, 355), "Photos")
    s.icon("lamp", "power", (320, 305), (170, 355), "Lamp")
    s.icon("mem", "memory", (450, 305), (265, 355), "Memory")
    s.arrow("bad", "torch", "cpu", hidden=True, tone="danger")
    s.arrow("trap", "cpu", "os", hidden=True, tone="danger")
    s.arrow("ask", "torch", "os", hidden=True)
    s.arrow("do", "os", "lamp", hidden=True)
    s.text("say", (320, 365), (170, 435), "", size=15, weight="bold")
    s.step("The torch app runs in user mode. It may calculate and use its own memory, but not touch the disk, the lamp or the bank app's memory.",
           torch="accent", cpu="accent", say="User mode: restricted")
    s.step("Its bug makes it try a forbidden instruction: write straight to the disk where your photos are.",
           bad="on", torch="danger", say="A forbidden order")
    s.step("The CPU looks at its mode. In user mode it refuses the instruction, and wakes the kernel instead. The disk never hears of it.",
           cpu="danger", trap="on", say="The hardware says no")
    s.step("Now the CPU is in kernel mode and runs the kernel's own code. The kernel ends the faulty app. The bank app and your photos are untouched.",
           bad="off", trap="off", cpu={"label": "CPU: kernel mode", "tone": "success", "fill": "success"}, os="accent", torch="muted", bank="success", disk="success", say="Only the faulty app ends")
    s.step("An honest torch app does it differently. It asks: please switch on the lamp. This request is a system call.",
           torch="accent", ask="on", bank="ink", disk="ink", say="Please switch on the lamp")
    s.step("The kernel checks whether this app may use the lamp, and then does it for the app.",
           do="on", lamp="success", say="Checked, then done")
    s.step("The CPU goes back to user mode, and the torch app continues. The app got its light and never touched the hardware.",
           ask="off", do="off", os="ink", cpu={"label": "CPU: user mode", "tone": "accent", "fill": "accent"}, say="Back to user mode")
    s.save()


def recipe():
    s = Story("os-story-recipe", "One recipe, two cookings",
              "A recipe book lies on the shelf. Nothing is cooking yet.", 370, 480)
    s.icon("book", "book", (320, 50), (170, 45), "Recipe: soup")
    for k, (wx, nx, nm) in {"a": (150, 85, "Asha"), "b": (490, 255, "Ravi")}.items():
        s.icon("cook" + k, "user", (wx, 130), (nx, 150), nm, hidden=True)
        s.icon("pot" + k, "food", (wx - 60, 225), (nx, 245), "Bowl", hidden=True, nr=24)
        s.box("card" + k, (wx - 10, 198, 140, 50), (nx - 70, 310, 140, 50), "", size=14, hidden=True)
    s.icon("ph", "phone", (320, 215), (170, 390), "Ring!", nr=22, hidden=True)
    s.text("say", (320, 350), (170, 465), "", size=15, weight="bold")
    s.step("The recipe is only text. It can lie here for years and no soup comes out. In a computer this is the program: a file on the disk.",
           book="accent", say="Program: text on a shelf")
    s.step("Asha starts to cook. She takes a bowl of her own, and keeps a finger on step 1. Now something is happening: this is a process.",
           book="ink", cooka="accent", pota="on", carda={"hidden": False, "label": "now at step 1"}, say="Process: a cooking in progress")
    s.step("She works on. The recipe is the same as before. What changes is her bowl and her place in the recipe.",
           carda={"label": "now at step 4", "tone": "accent", "fill": "accent"}, pota="accent", say="The recipe does not change")
    s.step("Ravi wants soup too. He uses the same book, but his own bowl and his own place. One program, two processes.",
           cookb="success", potb="success", cardb={"hidden": False, "label": "now at step 1", "tone": "success", "fill": "success"}, say="One program, two processes")
    s.step("The phone rings for Asha. Before she leaves, she writes on a card exactly where she stopped.",
           ph="warning", cooka="muted", carda={"label": "stopped: step 4", "tone": "warning", "fill": "warning"}, say="Write down where you stopped")
    s.step("Ravi goes on, and nothing of Asha's gets mixed into his bowl. Her bowl and her card just wait.",
           ph="off", cardb={"label": "now at step 3"}, say="The other one goes on")
    s.step("Asha comes back, reads her card, and continues at step 4 as if nothing had happened. The OS pauses and resumes a process in the same way.",
           cooka="accent", carda={"label": "now at step 4", "tone": "accent", "fill": "accent"}, say="Read the card, go on")
    s.save()


def clinic():
    s = Story("os-story-clinic", "A clinic with one doctor",
              "One doctor, a waiting room and an X-ray room. The doctor is the CPU, the patients are processes.", 360, 470)
    s.box("wait", (30, 60, 210, 110), (15, 40, 310, 95), "")
    s.text("lw", (135, 48), (170, 28), "Waiting room (ready)", size=14)
    s.box("doc", (400, 60, 210, 110), (15, 180, 310, 85), "")
    s.text("ld", (505, 48), (170, 168), "Doctor (running)", size=14)
    s.box("xr", (215, 215, 210, 100), (15, 310, 310, 85), "")
    s.text("lx", (320, 204), (170, 298), "X-ray (waiting)", size=14)
    s.icon("d", "medal", (570, 110), (285, 215), "Doctor", r=22)
    W = {"w1": ((85, 105), (75, 80)), "w2": ((185, 105), (185, 80)), "doc": ((455, 105), (90, 215)), "xr": ((320, 255), (170, 345))}
    s.icon("asha", "user", *W["w1"], "Asha", r=22, moves=True)
    s.icon("ravi", "user", *W["w2"], "Ravi", r=22, moves=True)
    s.text("say", (320, 348), (170, 445), "", size=15, weight="bold")
    s.step("Asha and Ravi could both go in at once. Only the doctor is missing. In the computer they are ready.",
           asha="accent", ravi="success", wait="ink", say="Ready: only the CPU is missing")
    s.step("The doctor calls Asha. Now she is running. Only one patient can be in this room.",
           asha={"tone": "accent", "fill": "accent", "at": W["doc"]}, say="Asha runs, Ravi is ready")
    s.step("The doctor needs a picture of Asha's hand. She goes to the X-ray and waits. The doctor cannot help her now, even with time to spare.",
           asha={"tone": "warning", "fill": "warning", "at": W["xr"]}, say="Asha waits for something else")
    s.step("So the doctor does not sit idle, but calls Ravi. One patient's wait is another patient's turn.",
           ravi={"tone": "success", "fill": "success", "at": W["doc"]}, say="The CPU stays busy")
    s.step("The picture is ready. Does Asha walk straight in? No: Ravi is with the doctor. She goes back to the waiting room.",
           asha={"tone": "accent", "fill": "accent", "at": W["w1"]}, say="From waiting to ready, not to running")
    s.step("Ravi has been in for a long time. A bell rings, and he returns to the waiting room, although he is not finished. This is preemption.",
           ravi={"tone": "success", "fill": "success", "at": W["w2"]}, say="The bell: back to ready")
    s.step("Asha is called again, and the doctor goes on where they stopped. Ready, running, waiting: everything a process does is a walk between these rooms.",
           asha={"tone": "accent", "fill": "accent", "at": W["doc"]}, say="Asha runs again")
    s.save()


def shell():
    s = Story("os-story-shell", "What happens when you type ls",
              "A terminal waits for a command. The program behind it is called the shell. Its process number here is 100.", 350, 440)
    s.box("term", (30, 20, 580, 56), (15, 15, 310, 56), "$ _", size=17, mono=True)
    s.icon("sh", "terminal", (150, 140), (85, 130), "Shell, pid 100", r=28)
    s.icon("ch", "terminal", (490, 140), (255, 130), "Shell, pid 101", r=28, hidden=True)
    s.box("mp", (60, 205, 180, 50), (15, 215, 140, 50), "memory: shell", size=14)
    s.box("mc", (400, 205, 180, 50), (185, 215, 140, 50), "memory: shell", size=14, hidden=True)
    s.arrow("fk", "sh", "ch", hidden=True)
    s.text("st", (320, 290), (170, 320), "", size=15, mono=True)
    s.text("say", (320, 335), (170, 415), "", size=15, weight="bold")
    s.step("You type ls and press Enter. The shell must start another program, but it must also survive to show the next prompt.",
           term={"label": "$ ls"}, sh="accent", say="Start ls, but stay alive")
    s.step("fork: the shell copies itself. Process 101 is the child, with a copy of the same memory. Both continue at the same line.",
           fk="on", ch="success", mc="on", st="fork()", say="Two equal processes")
    s.step("How do they know who is who? fork gives each a different answer: the parent gets 101, the child gets 0.",
           st="parent: 101, child: 0", say="The return value tells them")
    s.step("exec: the child throws away its copy of the shell and loads the program ls. It is still process 101, with a new program inside.",
           fk="off", mc={"label": "memory: ls", "tone": "success", "fill": "success"}, ch={"label": "ls, pid 101"}, st="exec(ls)", say="Same process, new program")
    s.step("wait: the shell stops here until its child has finished. It uses no CPU while it waits.",
           sh="muted", st="wait()", say="The parent waits")
    s.step("ls prints the file names and calls exit with status 0: all went well. Its memory is freed, only the small note with the status is left.",
           term={"label": "notes.txt  photo.png"}, ch="muted", mc="off", st="exit(0)", say="The child leaves a note")
    s.step("The shell picks up the note, and the last trace of process 101 is removed. Then it shows the prompt again.",
           term={"label": "$ _"}, sh="accent", ch="off", st="status 0", say="Ready for the next command")
    s.save()


def kitchen():
    s = Story("os-story-kitchen", "One kitchen, two cooks",
              "A kitchen is a process: a stove, a pantry and the order tickets. One cook works in it. The cook is a thread.", 390, 480)
    s.box("k", (30, 20, 580, 290), (12, 15, 316, 355), "")
    for i, (id, ic, l) in enumerate([("pan", "fridge", "Pantry"), ("st", "food", "Soup pot"), ("tk", "file", "Orders")]):
        s.icon(id, ic, (150 + 170 * i, 65), (65 + 105 * i, 60), l)
    s.icon("c1", "user", (190, 190), (90, 190), "Cook 1")
    s.icon("c2", "user", (450, 190), (250, 190), "Cook 2", hidden=True)
    s.box("b1", (90, 250, 200, 42), (22, 270, 140, 50), "simmer the soup", size=14)
    s.box("b2", (350, 250, 200, 42), (178, 270, 140, 50), "make the salad", size=14, hidden=True)
    s.arrow("a1", "c1", "pan", hidden=True)
    s.arrow("a2", "c2", "pan", hidden=True)
    s.text("say", (320, 360), (170, 430), "", size=15, weight="bold")
    s.step("The soup must simmer for ten minutes, and the cook stands and waits. An order for a salad comes in, and nobody takes it.",
           c1="warning", st="warning", tk="danger", say="One worker: everything waits")
    s.step("We could build a second kitchen for the salad. That is a second process: safe, but expensive, and it cannot use this pantry.",
           say="A second kitchen costs a lot")
    s.step("Instead, a second cook comes into the same kitchen. That is a second thread. The salad starts while the soup still simmers.",
           c2="success", b2="success", tk="ink", say="A second thread")
    s.step("Both use the same pantry and the same order tickets. In a program: the same code, global variables, heap and open files.",
           a1="on", a2="on", pan="accent", tk="accent", say="Shared: the kitchen")
    s.step("But each has a cutting board and a place in the recipe of their own. In a program: a stack, registers and a program counter for each thread.",
           a1="off", a2="off", pan="ink", tk="ink", c1="accent", b1="accent", say="Private: board and place")
    s.step("One danger comes with it. One egg is left in the pantry, and both reach for it at the same moment. Shared things need rules.",
           a1="on", a2="on", pan="danger", say="Who gets the last egg?")
    s.save()


def ipc():
    s = Story("os-story-ipc", "Two processes, one wall",
              "Two processes want to work together. Each has its own memory, and a wall between them that neither can cross.", 370, 460)
    s.icon("a", "user", (90, 70), (60, 55), "Process A")
    s.icon("b", "user", (550, 70), (280, 55), "Process B")
    s.box("ma", (25, 130, 130, 50), (10, 120, 100, 50), "x = 5", size=15, mono=True)
    s.box("mb", (485, 130, 130, 50), (230, 120, 100, 50), "x = ?", size=15, mono=True)
    s.box("wall", (312, 25, 16, 160), (164, 25, 12, 150), "", tone="muted")
    s.box("shm", (220, 125, 200, 60), (75, 205, 190, 50), "", size=15, mono=True, hidden=True)
    s.box("ker", (90, 245, 460, 56), (15, 300, 310, 56), "Kernel", size=16)
    s.arrow("wa", "ma", "shm", hidden=True)
    s.arrow("wb", "shm", "mb", hidden=True)
    s.arrow("sa", "ma", "ker", label="send", hidden=True)
    s.arrow("sb", "ker", "mb", label="receive", hidden=True)
    s.text("say", (320, 350), (170, 430), "", size=15, weight="bold")
    s.step("Process A has worked out x = 5, and process B needs it. But B cannot look into A's memory. The wall is there to protect both.",
           ma="accent", mb="warning", say="B cannot see A's x")
    s.step("First way: both ask the kernel for one piece of memory that is visible on both sides, like a whiteboard set into the wall.",
           ker="accent", shm="on", wall="off", say="Shared memory: a whiteboard")
    s.step("A writes 5 on it, and B reads it. The kernel is not needed any more, and nothing is copied through it. This is the fastest way.",
           ker="ink", shm={"label": "x = 5", "tone": "success", "fill": "success"}, wa="on", wb="on", mb={"label": "x = 5", "tone": "success", "fill": "success"}, say="Write here, read there")
    s.step("The price: if both write at the same moment, the result can be wrong. The two processes must agree on rules themselves.",
           shm="danger", wb="off", say="Fast, but you need rules")
    s.step("Second way: leave the wall closed. A gives the message to the kernel with send. The kernel keeps a copy.",
           shm="off", wa="off", wall="muted", mb={"label": "x = ?", "tone": "warning", "fill": "warning"}, sa="on", ker={"label": "Kernel holds: 5", "tone": "accent", "fill": "accent"}, say="Message passing: a waiter")
    s.step("When B calls receive, the kernel hands it the copy. Two copies make it slower, but A and B never touch the same memory.",
           sa="off", sb="on", ker={"label": "Kernel", "tone": "ink", "fill": "none"}, mb={"label": "x = 5", "tone": "success", "fill": "success"}, say="Slower, but orderly")
    s.save()


SCENES = [phone, torch, recipe, clinic, shell, kitchen, ipc]

if __name__ == "__main__":
    for f in SCENES:
        f()
    print(f"Chapter 1: {len(SCENES)} story scenes current")
