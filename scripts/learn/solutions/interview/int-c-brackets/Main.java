import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        char[] st = new char[s.length()];   // openers still waiting for their partner
        int top = 0;
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') { st[top++] = c; continue; }
            char want = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (top == 0 || st[top - 1] != want) { System.out.println("NO"); return; }
            top--;
        }
        System.out.println(top == 0 ? "YES" : "NO");
    }
}
