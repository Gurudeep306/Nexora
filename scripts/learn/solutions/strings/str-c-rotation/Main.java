import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String a = in.readLine().trim(), b = in.readLine().trim();
        boolean ok = a.length() == b.length() && (a + a).contains(b);
        System.out.println(ok ? "YES" : "NO");
    }
}
