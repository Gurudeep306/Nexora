import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        ArrayDeque<Integer> counts = new ArrayDeque<>();
        ArrayDeque<StringBuilder> saved = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int k = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (Character.isDigit(c)) k = k * 10 + (c - '0');
            else if (c == '[') { counts.push(k); saved.push(cur); cur = new StringBuilder(); k = 0; }
            else if (c == ']') {
                StringBuilder outer = saved.pop();
                String inner = cur.toString();
                for (int t = counts.pop(); t > 0; t--) outer.append(inner);
                cur = outer;
            } else cur.append(c);
        }
        System.out.println(cur);
    }
}
