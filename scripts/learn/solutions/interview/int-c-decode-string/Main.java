import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        ArrayDeque<StringBuilder> texts = new ArrayDeque<>();   // text paused at each level
        ArrayDeque<Integer> counts = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int num = 0;
        for (char ch : s.toCharArray()) {
            if (Character.isDigit(ch)) num = num * 10 + (ch - '0');
            else if (ch == '[') { texts.push(cur); counts.push(num); cur = new StringBuilder(); num = 0; }   // pause
            else if (ch == ']') {
                StringBuilder prev = texts.pop();
                int k = counts.pop();
                for (int i = 0; i < k; i++) prev.append(cur);   // resume with k copies
                cur = prev;
            } else cur.append(ch);
        }
        System.out.println(cur);
    }
}
