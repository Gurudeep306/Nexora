root = {}
for w in ["cat", "car", "do"]:
    node = root
    for ch in w:
        if ch not in node:
            node[ch] = {}
        node = node[ch]
    node["$"] = True
print(len(root))
