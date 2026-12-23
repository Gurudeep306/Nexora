import java.io.*;

public class Main {
    static long ds(long n) {
        if (n == 0) return 0;             // base case
        return n % 10 + ds(n / 10);       // last digit + the rest
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(in.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) sb.append(ds(Long.parseLong(in.readLine().trim()))).append('\n');
        System.out.print(sb);
    }
}
