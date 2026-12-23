import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        long[] st = new long[s.length() + 1];
        int top = 1;                          // st[0] is the outermost level
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '(') st[top++] = 0;
            else {
                long v = st[--top];
                st[top - 1] += Math.max(2 * v, 1);
            }
        }
        System.out.println(st[0]);
    }
}
