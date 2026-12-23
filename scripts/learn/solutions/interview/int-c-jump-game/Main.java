import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long reach = 0;                           // farthest stone reachable so far
        for (int i = 0; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            if (i > reach) { System.out.println("NO"); return; }   // nothing earlier gets here
            reach = Math.max(reach, i + x);
        }
        System.out.println("YES");
    }
}
