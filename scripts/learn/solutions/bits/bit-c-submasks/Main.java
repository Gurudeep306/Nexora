import java.io.*;
import java.util.*;

public class Main {
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st;
    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }

    public static void main(String[] args) throws IOException {
        int m = Integer.parseInt(next());
        StringBuilder sb = new StringBuilder();
        for (int sub = m; ; sub = (sub - 1) & m) {   // next smaller submask
            sb.append(sub).append('\n');
            if (sub == 0) break;
        }
        System.out.print(sb);
    }
}
