import java.io.*;

public class Main {
    static boolean v(char ch) { return ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u'; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int k = Integer.parseInt(br.readLine().trim());
        String s = br.readLine().trim();
        int c = 0;
        for (int i = 0; i < k; i++) if (v(s.charAt(i))) c++;
        int best = c;
        for (int r = k; r < s.length(); r++) {
            if (v(s.charAt(r))) c++;
            if (v(s.charAt(r - k))) c--;
            best = Math.max(best, c);
        }
        System.out.println(best);
    }
}
