import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine();
        int i = 0, n = s.length();
        while (i < n && s.charAt(i) == ' ') i++;
        long sign = 1, value = 0;
        if (i < n && (s.charAt(i) == '+' || s.charAt(i) == '-')) { sign = s.charAt(i) == '-' ? -1 : 1; i++; }
        final long CAP = 1L << 31;
        while (i < n && Character.isDigit(s.charAt(i))) {
            value = Math.min(CAP, value * 10 + (s.charAt(i) - '0'));
            i++;
        }
        long r = Math.max(-CAP, Math.min(CAP - 1, sign * value));
        System.out.println(r);
    }
}
