import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        long total = 0, cur = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= '0' && c <= '9') cur = cur * 10 + (c - '0');
            else { total += cur; cur = 0; }
        }
        System.out.println(total + cur);
    }
}
