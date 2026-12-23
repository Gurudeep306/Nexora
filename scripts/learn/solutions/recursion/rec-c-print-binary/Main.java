import java.io.*;

public class Main {
    static void bin(long n, StringBuilder out) {
        if (n >= 2) bin(n / 2, out);    // the higher digits first
        out.append(n % 2);              // then the last bit
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(in.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            bin(Long.parseLong(in.readLine().trim()), sb);
            sb.append('\n');
        }
        System.out.print(sb);
    }
}
