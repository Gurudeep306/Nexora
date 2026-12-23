import java.io.*;
import java.util.*;

public class Main {
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
    static StringTokenizer st;
    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }
    static int nextInt() throws IOException { return Integer.parseInt(next()); }
    static long nextLong() throws IOException { return Long.parseLong(next()); }

    public static void main(String[] args) throws IOException {
        int m = nextInt();
        char g;
        if (m >= 90) g = 'A';
        else if (m >= 75) g = 'B';
        else if (m >= 60) g = 'C';
        else if (m >= 40) g = 'D';
        else g = 'F';
        System.out.println(g);
    }
}
