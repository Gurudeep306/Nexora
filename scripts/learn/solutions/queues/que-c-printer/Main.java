import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in), m = (int) next(in);
        ArrayDeque<int[]> q = new ArrayDeque<>();      // {priority, job}
        int[] cnt = new int[10];
        for (int i = 0; i < n; i++) { int p = (int) next(in); q.addLast(new int[]{p, i}); cnt[p]++; }
        int minutes = 0;
        while (true) {
            int[] job = q.pollFirst();
            boolean higher = false;
            for (int x = job[0] + 1; x <= 9; x++) if (cnt[x] > 0) higher = true;
            if (higher) { q.addLast(job); continue; }   // a more urgent job waits: go to the back
            minutes++;
            cnt[job[0]]--;
            if (job[1] == m) break;
        }
        System.out.println(minutes);
    }

    static long next(DataInputStream in) throws IOException {
        int c = in.read();
        while (c != '-' && (c < '0' || c > '9')) c = in.read();
        boolean neg = c == '-';
        if (neg) c = in.read();
        long r = 0;
        while (c >= '0' && c <= '9') { r = r * 10 + (c - '0'); c = in.read(); }
        return neg ? -r : r;
    }
}
