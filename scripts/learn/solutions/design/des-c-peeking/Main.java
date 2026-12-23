import java.io.*;
import java.util.*;

public class Main {
    static class PeekingIterator {
        Iterator<Long> it; boolean has; long cached;
        PeekingIterator(Iterator<Long> it) { this.it = it; has = it.hasNext(); if (has) cached = it.next(); }
        boolean hasNext() { return has; }
        long peek() { return cached; }
        long next() {
            long r = cached;
            has = it.hasNext();
            if (has) cached = it.next();      // refill the cache
            return r;
        }
    }

    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int n = Integer.parseInt(t[0]), p = 1;
        List<Long> a = new ArrayList<>();
        for (int i = 0; i < n; i++) a.add(Long.parseLong(t[p++]));
        PeekingIterator pk = new PeekingIterator(a.iterator());
        int q = Integer.parseInt(t[p++]);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            if (op.equals("hasNext")) sb.append(pk.hasNext()).append('\n');
            else if (!pk.hasNext()) sb.append("NONE\n");
            else sb.append(op.equals("peek") ? pk.peek() : pk.next()).append('\n');
        }
        System.out.print(sb);
    }
}
