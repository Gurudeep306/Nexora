import java.io.*;

public class Main {
    static String typed(String s) {
        StringBuilder st = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '#') { if (st.length() > 0) st.setLength(st.length() - 1); }
            else if (c >= 'a' && c <= 'z') st.append(c);
        }
        return st.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine(), b = br.readLine();
        System.out.println(typed(a).equals(typed(b)) ? "YES" : "NO");
    }
}
