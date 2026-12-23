import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] in = new String(System.in.readAllBytes()).trim().split("\\s+");
        char[] s = (in[0] + "#" + in[1]).toCharArray();
        int n = s.length, m = in[0].length(), l = 0, r = 0;
        int[] z = new int[n];
        for (int i = 1; i < n; i++) {
            if (i < r) z[i] = Math.min(r - i, z[i - l]);
            while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
            if (i + z[i] > r) { l = i; r = i + z[i]; }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = m + 1; i < n; i++) {
            if (i > m + 1) sb.append(' ');
            sb.append(z[i]);
        }
        System.out.println(sb);
    }
}
