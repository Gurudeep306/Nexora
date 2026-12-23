import java.io.*;

public class Main {
    static int nextLive(String s, int p) {
        int skip = 0;
        while (p >= 0) {
            char c = s.charAt(p);
            if (c == '#') skip++;
            else if (skip > 0) skip--;
            else break;
            p--;
        }
        return p;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim(), b = br.readLine().trim();
        int i = a.length() - 1, j = b.length() - 1;
        boolean ok;
        while (true) {
            i = nextLive(a, i);
            j = nextLive(b, j);
            if (i < 0 || j < 0) { ok = i < 0 && j < 0; break; }
            if (a.charAt(i) != b.charAt(j)) { ok = false; break; }
            i--; j--;
        }
        System.out.println(ok ? "YES" : "NO");
    }
}
