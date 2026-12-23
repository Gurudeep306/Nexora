import java.io.*;

public class Main {
    static int steps(long n) {                // the tail call, written as a loop
        int c = 0;
        while (n != 1) { n = (n % 2 == 0) ? n / 2 : 3 * n + 1; c++; }
        return c;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(in.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) sb.append(steps(Long.parseLong(in.readLine().trim()))).append('\n');
        System.out.print(sb);
    }
}
