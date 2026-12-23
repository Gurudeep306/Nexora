import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[][] ev = new long[n][2];
        for (int k = 0; k < n; k++) { ev[k][0] = nl(); ev[k][1] = nl(); }
        Arrays.sort(ev, (a, b) -> Long.compare(a[0], b[0]));   // by start
        PriorityQueue<Long> ends = new PriorityQueue<>();
        long day = 0; int i = 0, count = 0;
        while (i < n || !ends.isEmpty()) {
            if (ends.isEmpty()) day = Math.max(day, ev[i][0]);  // jump over empty days
            while (i < n && ev[i][0] <= day) ends.add(ev[i++][1]);
            while (!ends.isEmpty() && ends.peek() < day) ends.poll();   // already over
            if (!ends.isEmpty()) { ends.poll(); count++; day++; }      // soonest-ending first
        }
        System.out.println(count);
    }
}
