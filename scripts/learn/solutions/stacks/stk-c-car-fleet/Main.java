import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long target = ni();
        long[][] car = new long[n][2];
        for (int i = 0; i < n; i++) car[i][0] = ni();
        for (int i = 0; i < n; i++) car[i][1] = ni();
        Arrays.sort(car, (x, y) -> Long.compare(y[0], x[0]));
        long topD = -1, topS = 1;
        int fleets = 0;
        for (long[] c : car) {
            long d = target - c[0], s = c[1];
            if (fleets == 0 || d * topS > topD * s) { fleets++; topD = d; topS = s; }
        }
        System.out.println(fleets);
    }
}
