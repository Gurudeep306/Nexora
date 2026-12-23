import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1;
        ArrayDeque<Long> hits = new ArrayDeque<>();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            long time = Long.parseLong(t[p++]);
            if (op.equals("hit")) { hits.addLast(time); continue; }
            while (!hits.isEmpty() && hits.peekFirst() <= time - 300) hits.pollFirst();   // too old, forever
            sb.append(hits.size()).append('\n');
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
