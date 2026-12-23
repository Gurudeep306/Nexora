import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        long depth = 0, total = 0;
        int i = 0, n = s.length();
        while (i < n) {
            char c = s.charAt(i);
            if (c == '[') { depth++; i++; }                 // a call would start here
            else if (c == ']') { depth--; i++; }            // ...and return here
            else if (c == '-' || Character.isDigit(c)) {
                int sign = 1;
                if (c == '-') { sign = -1; i++; }
                long v = 0;
                while (i < n && Character.isDigit(s.charAt(i))) v = v * 10 + (s.charAt(i++) - '0');
                total += sign * v * depth;
            } else i++;                                     // commas
        }
        System.out.println(total);
    }
}
