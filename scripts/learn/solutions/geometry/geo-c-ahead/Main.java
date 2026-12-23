import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        long[] v = new long[5];
        for (int i = 0; i < 5; i++) { in.nextToken(); v[i] = (long) in.nval; }
        long ox = v[0], oy = v[1], ux = v[2] - ox, uy = v[3] - oy;   // the direction you face
        int q = (int) v[4];
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            in.nextToken(); long px = (long) in.nval;
            in.nextToken(); long py = (long) in.nval;
            long d = ux * (px - ox) + uy * (py - oy);                  // dot product with O→P
            out.append(d > 0 ? "AHEAD\n" : d < 0 ? "BEHIND\n" : "SIDE\n");
        }
        System.out.print(out);
    }
}
