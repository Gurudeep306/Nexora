import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine();
        // parse: each list is a List<Object> holding Longs and Lists
        Deque<List<Object>> open = new ArrayDeque<>();
        List<Object> root = null;
        StringBuilder num = new StringBuilder();
        for (char ch : s.toCharArray()) {
            if (ch == '[') {
                List<Object> l = new ArrayList<>();
                if (open.isEmpty()) root = l; else open.peek().add(l);
                open.push(l);
            } else if (ch == ',' || ch == ']') {
                if (num.length() > 0) { open.peek().add(Long.parseLong(num.toString())); num.setLength(0); }
                if (ch == ']') open.pop();
            } else if (ch != ' ') num.append(ch);
        }
        // the iterator: a stack of (list, index)
        Deque<List<Object>> ls = new ArrayDeque<>();
        Deque<int[]> idx = new ArrayDeque<>();
        ls.push(root); idx.push(new int[]{0});
        StringBuilder sb = new StringBuilder();
        while (!ls.isEmpty()) {
            List<Object> l = ls.peek();
            int[] i = idx.peek();
            if (i[0] == l.size()) { ls.pop(); idx.pop(); continue; }
            Object x = l.get(i[0]++);
            if (x instanceof List) {
                @SuppressWarnings("unchecked") List<Object> child = (List<Object>) x;
                ls.push(child); idx.push(new int[]{0});     // go down into the sub-list
            } else {
                if (sb.length() > 0) sb.append(' ');
                sb.append(x);
            }
        }
        System.out.println(sb.length() == 0 ? "EMPTY" : sb.toString());
    }
}
