import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        long[] v = new long[5];
        for (int i = 0; i < 5; i++) { in.nextToken(); v[i] = (long) in.nval; }
        long ax = v[0], ay = v[1], ux = v[2] - ax, uy = v[3] - ay;
        int n = (int) v[4], left = 0, right = 0, on = 0;
        for (int i = 0; i < n; i++) {
            in.nextToken(); long px = (long) in.nval;
            in.nextToken(); long py = (long) in.nval;
            long c = ux * (py - ay) - uy * (px - ax);          // orient(A, B, P)
            if (c > 0) left++;
            else if (c < 0) right++;
            else on++;
        }
        System.out.println(left + " " + right + " " + on);
    }
}
