import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int m = Integer.parseInt(br.readLine().trim());
        String[] t = br.readLine().trim().split("\\s+");
        long[] st = new long[m];
        int top = 0;
        for (int i = m - 1; i >= 0; i--) {
            if (t[i].length() == 1 && "+-*/".indexOf(t[i].charAt(0)) >= 0) {
                long a = st[--top], b = st[--top];
                char op = t[i].charAt(0);
                st[top++] = op == '+' ? a + b : op == '-' ? a - b : op == '*' ? a * b : a / b;
            } else {
                st[top++] = Long.parseLong(t[i]);
            }
        }
        System.out.println(st[0]);
    }
}
