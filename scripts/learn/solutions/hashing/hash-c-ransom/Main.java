import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String note = br.readLine().trim(), mag = br.readLine().trim();
        int[] have = new int[26];
        for (int i = 0; i < mag.length(); i++) have[mag.charAt(i) - 'a']++;
        for (int i = 0; i < note.length(); i++)
            if (--have[note.charAt(i) - 'a'] < 0) { System.out.println("NO"); return; }
        System.out.println("YES");
    }
}
