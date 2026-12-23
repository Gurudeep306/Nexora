import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        long d = 0;
        for (int i = 0; i < s.length(); i++) d += s.charAt(i) - '0';   // the one big digit sum
        while (d >= 10) {                                              // the tail call, as a loop
            long t = 0;
            for (; d > 0; d /= 10) t += d % 10;
            d = t;
        }
        System.out.println(d);
    }
}
