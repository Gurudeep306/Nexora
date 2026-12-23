import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int m = Integer.parseInt(br.readLine().trim());
        StringTokenizer tk = new StringTokenizer(br.readLine());
        long[] st = new long[m];
        int top = 0;
        for (int i = 0; i < m; i++) {
            String t = tk.nextToken();
            if (t.length() == 1 && "+-*/".indexOf(t.charAt(0)) >= 0) {
                long b = st[--top], a = st[--top];
                char op = t.charAt(0);
                st[top++] = op == '+' ? a + b : op == '-' ? a - b : op == '*' ? a * b : a / b;
            } else {
                st[top++] = Long.parseLong(t);
            }
        }
        System.out.println(st[0]);
    }
}
