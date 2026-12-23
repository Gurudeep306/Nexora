import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim(), b = br.readLine().trim();
        int n = a.length();
        int[][] pos = new int[26][n];
        int[] cnt = new int[26], used = new int[26];
        for (int i = 0; i < n; i++) { int c = b.charAt(i) - 'a'; pos[c][cnt[c]++] = i; }
        int[] p = new int[n];
        for (int i = 0; i < n; i++) { int c = a.charAt(i) - 'a'; p[i] = pos[c][used[c]++]; }
        long inv = 0;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (p[i] > p[j]) inv++;
        System.out.println(inv);
    }
}
