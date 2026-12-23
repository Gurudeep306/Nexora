import java.io.*;

public class Main {
    static int prec(char c) { return c == '^' ? 3 : (c == '*' || c == '/') ? 2 : 1; }

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        StringBuilder out = new StringBuilder();
        char[] ops = new char[s.length()];
        int top = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (Character.isLetter(c)) out.append(c);
            else if (c == '(') ops[top++] = c;
            else if (c == ')') {
                while (ops[top - 1] != '(') out.append(ops[--top]);
                top--;
            } else {
                while (top > 0 && ops[top - 1] != '(' &&
                       (prec(ops[top - 1]) > prec(c) || (prec(ops[top - 1]) == prec(c) && c != '^')))
                    out.append(ops[--top]);
                ops[top++] = c;
            }
        }
        while (top > 0) out.append(ops[--top]);
        System.out.println(out);
    }
}
