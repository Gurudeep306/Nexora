import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        boolean[] kill = new boolean[n];
        int[] st = new int[n];
        int top = 0;
        for (int i = 0; i < n; i++) {
            char c = s.charAt(i);
            if (c == '(') st[top++] = i;
            else if (c == ')') {
                if (top > 0) top--;
                else kill[i] = true;
            }
        }
        for (int k = 0; k < top; k++) kill[st[k]] = true;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) if (!kill[i]) sb.append(s.charAt(i));
        System.out.println(sb.length() == 0 ? "EMPTY" : sb.toString());
    }
}
