import json, os, re, shutil, subprocess, sys, tempfile

binary, pairs_path, model = sys.argv[1], sys.argv[2], sys.argv[3]
if pairs_path.endswith("decisions.json"):
    pairs = [["changed", "en", p["old_title"], p["old_body"], p["new_title"], p["new_body"]] for p in json.load(open(pairs_path))]
else:
    pairs = json.load(open(pairs_path))


def make_home(root):
    os.makedirs(root + "/project/.git")
    os.makedirs(root + "/.etch/model")
    if model != "-":
        os.symlink(os.path.abspath(model), root + "/.etch/model/meaning.bin")


def save(root, title, body):
    call = {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "etch_save", "arguments": {"title": title, "body": body}}}
    output = subprocess.run([binary, "mcp"], input=json.dumps(call) + "\n", env={"HOME": root, "PATH": "/usr/bin:/bin"}, cwd=root + "/project", capture_output=True, text=True, check=True).stdout
    return json.loads(output.splitlines()[0])["result"]["content"][0]["text"]


def saved_id(reply):
    return int(re.search(r"#(\d+)", reply).group(1))


def judge(reply, old_id):
    listed = reply.partition("\n")[2].replace('"id"', "")
    named = {int(x) for x in re.findall(r"#(\d+) ", listed)}
    replaced = f"replaced #{old_id}:" in reply
    return replaced, old_id in named, len(named), len(reply)


with tempfile.TemporaryDirectory() as work:
    make_home(work + "/all")
    ids = [saved_id(save(work + "/all", p[2], p[3])) for p in pairs]
    shutil.copytree(work + "/all/.etch", work + "/stored", symlinks=True)

    for scenario in ("alone", "shared"):
        rows = []
        for number, pair in enumerate(pairs):
            if scenario == "shared":
                # a project is its folder, so every pair restores the same one
                root = work + "/all"
                shutil.rmtree(root + "/.etch")
                shutil.copytree(work + "/stored", root + "/.etch", symlinks=True)
                old_id = ids[number]
            else:
                root = f"{work}/alone-{number}"
                make_home(root)
                old_id = saved_id(save(root, pair[2], pair[3]))
            rows.append((pair[0], *judge(save(root, pair[4], pair[5]), old_id)))

        print(f"{scenario}:", end="")
        for kind in ("changed", "same", "unrelated"):
            group = [r for r in rows if r[0] == kind]
            if not group:
                continue
            replaced = sum(r[1] for r in group)
            named = sum(r[2] for r in group)
            warned = sum(r[3] > 0 for r in group)
            print(f" | {kind} {len(group)}: replaced {replaced}, old named {named}, any warning {warned}", end="")
        print(f" | names per save {sum(r[3] for r in rows) / len(rows):.2f}, tokens per reply {sum(r[4] for r in rows) / len(rows) / 4:.0f}")
