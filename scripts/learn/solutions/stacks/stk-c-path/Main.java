import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        ArrayDeque<String> st = new ArrayDeque<>();
        for (String part : s.split("/")) {
            if (part.isEmpty() || part.equals(".")) continue;
            if (part.equals("..")) { if (!st.isEmpty()) st.pollLast(); }
            else st.addLast(part);
        }
        StringBuilder sb = new StringBuilder();
        for (String f : st) sb.append('/').append(f);
        System.out.println(sb.length() == 0 ? "/" : sb.toString());
    }
}
