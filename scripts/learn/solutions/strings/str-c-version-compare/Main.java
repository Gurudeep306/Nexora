import java.io.*;

public class Main {
    static int pos;

    static long part(String s) {
        long v = 0;
        while (pos < s.length() && s.charAt(pos) != '.') v = v * 10 + (s.charAt(pos++) - '0');
        if (pos < s.length()) pos++;
        return v;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String a = in.readLine().trim(), b = in.readLine().trim();
        int i = 0, j = 0, r = 0;
        while ((i < a.length() || j < b.length()) && r == 0) {
            pos = i; long x = part(a); i = pos;
            pos = j; long y = part(b); j = pos;
            if (x != y) r = x < y ? -1 : 1;
        }
        System.out.println(r);
    }
}
