import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] h = new long[n];
        for (int k = 0; k < n; k++) { in.nextToken(); h[k] = (long) in.nval; }
        int L = 0, R = n - 1;
        long lm = 0, rm = 0, water = 0;
        while (L < R) {
            if (h[L] < h[R]) {                 // the right holds a taller wall: leftMax decides
                lm = Math.max(lm, h[L]);
                water += lm - h[L++];
            } else {                           // mirrored
                rm = Math.max(rm, h[R]);
                water += rm - h[R--];
            }
        }
        System.out.println(water);
    }
}
