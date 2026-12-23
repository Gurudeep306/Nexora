import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long x = Long.parseLong(br.readLine().trim());
            long r = (long) Math.sqrt((double) x);            // a guess, maybe off by one
            while (r > 0 && r * r > x) r--;                    // correct it with exact integers
            while ((r + 1) * (r + 1) <= x) r++;
            sb.append(r).append('\n');
        }
        System.out.print(sb);
    }
}
