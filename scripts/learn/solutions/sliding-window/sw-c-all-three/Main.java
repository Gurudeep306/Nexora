import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int[] cnt = new int[3];
        int l = 0;
        long count = 0;
        for (int r = 0; r < s.length(); r++) {
            cnt[s.charAt(r) - 'a']++;
            while (cnt[0] > 0 && cnt[1] > 0 && cnt[2] > 0) cnt[s.charAt(l++) - 'a']--;
            count += l;
        }
        System.out.println(count);
    }
}
