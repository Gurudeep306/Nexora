import java.io.*;

public class Main {
    static long parse(String s) {
        int i = 0, n = s.length();
        while (i < n && s.charAt(i) == ' ') i++;                     // 1. spaces
        int sign = 1;
        if (i < n && (s.charAt(i) == '+' || s.charAt(i) == '-')) sign = s.charAt(i++) == '-' ? -1 : 1;   // 2. one sign
        long v = 0;
        while (i < n && s.charAt(i) >= '0' && s.charAt(i) <= '9')    // 3. digits, capped at 2^31
            v = Math.min(v * 10 + (s.charAt(i++) - '0'), 2147483648L);
        return Math.max(-2147483648L, Math.min(2147483647L, sign * v));   // 4. clamp
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < q; k++) {
            String line = br.readLine();
            if (line == null) line = "";
            sb.append(parse(line)).append('\n');
        }
        System.out.print(sb);
    }
}
