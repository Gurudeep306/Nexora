import java.io.*;

public class Main {
    static int idx(char c) { return c == 'Q' ? 0 : c == 'W' ? 1 : c == 'E' ? 2 : 3; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int n = s.length(), q = n / 4;
        int[] out = new int[4];
        for (int i = 0; i < n; i++) out[idx(s.charAt(i))]++;
        if (out[0] <= q && out[1] <= q && out[2] <= q && out[3] <= q) { System.out.println(0); return; }
        int l = 0, best = n;
        for (int r = 0; r < n; r++) {
            out[idx(s.charAt(r))]--;
            while (l < n && out[0] <= q && out[1] <= q && out[2] <= q && out[3] <= q) {
                best = Math.min(best, r - l + 1);
                out[idx(s.charAt(l++))]++;
            }
        }
        System.out.println(best);
    }
}
