import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        int cur = 0, best = 0;                       // cur = run of 1s ending here
        for (int i = 0; i < n; i++) {
            in.nextToken();
            cur = ((int) in.nval == 1) ? cur + 1 : 0;
            best = Math.max(best, cur);              // update every step, not only at a 0
        }
        System.out.println(best);
    }
}
