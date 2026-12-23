import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int n = s.length();
        int[] last = new int[26];
        for (int i = 0; i < n; i++) last[s.charAt(i) - 'a'] = i;
        StringBuilder sb = new StringBuilder();
        int start = 0, end = 0, count = 0;
        for (int i = 0; i < n; i++) {
            end = Math.max(end, last[s.charAt(i) - 'a']);   // this piece must reach here
            if (i == end) {
                if (count++ > 0) sb.append(' ');
                sb.append(end - start + 1);
                start = i + 1;
            }
        }
        System.out.println(count);
        System.out.println(sb);
    }
}
