import java.io.*;

public class Main {
    static long rev(long n) {
        long acc = 0;                            // rev(n, acc) as a loop
        while (n > 0) { acc = acc * 10 + n % 10; n /= 10; }
        return acc;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(in.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) sb.append(rev(Long.parseLong(in.readLine().trim()))).append('\n');
        System.out.print(sb);
    }
}
