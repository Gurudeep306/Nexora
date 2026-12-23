import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String a = in.readLine().trim(), b = in.readLine().trim();
        StringBuilder out = new StringBuilder();
        int n = Math.max(a.length(), b.length());
        for (int i = 0; i < n; i++) {
            if (i < a.length()) out.append(a.charAt(i));
            if (i < b.length()) out.append(b.charAt(i));
        }
        System.out.println(out);
    }
}
