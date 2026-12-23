import java.io.*;

public class Main {
    static long[] nums;
    static char[] ops;
    static int nt = 0, ot = 0;

    static int prec(char c) { return (c == '*' || c == '/') ? 2 : 1; }

    static void reduce() {
        long b = nums[--nt], a = nums[--nt];
        char op = ops[--ot];
        nums[nt++] = op == '+' ? a + b : op == '-' ? a - b : op == '*' ? a * b : a / b;
    }

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine();
        nums = new long[s.length() + 1];
        ops = new char[s.length() + 1];
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == ' ') continue;
            if (Character.isDigit(c)) {
                long v = 0;
                while (i < s.length() && Character.isDigit(s.charAt(i))) v = v * 10 + (s.charAt(i++) - '0');
                i--;
                nums[nt++] = v;
            } else if (c == '(') ops[ot++] = c;
            else if (c == ')') {
                while (ops[ot - 1] != '(') reduce();
                ot--;
            } else {
                while (ot > 0 && ops[ot - 1] != '(' && prec(ops[ot - 1]) >= prec(c)) reduce();
                ops[ot++] = c;
            }
        }
        while (ot > 0) reduce();
        System.out.println(nums[0]);
    }
}
