import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] st = new int[s.length() + 1];
        int top = 0, best = 0;
        st[top++] = -1;
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '(') { st[top++] = i; continue; }
            top--;
            if (top == 0) st[top++] = i;
            else best = Math.max(best, i - st[top - 1]);
        }
        System.out.println(best);
    }
}
