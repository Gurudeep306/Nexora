import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine() + " " + br.readLine());
        char[] a = st.nextToken().toCharArray(), b = st.nextToken().toCharArray();
        int[] need = new int[26];
        for (char c : b) need[c - 'a']++;
        int missing = b.length, left = 0, bestL = -1, bestLen = Integer.MAX_VALUE;
        for (int r = 0; r < a.length; r++) {
            if (need[a[r] - 'a']-- > 0) missing--;                 // a needed copy arrived
            if (missing == 0) {
                while (need[a[left] - 'a'] < 0) need[a[left++] - 'a']++;   // drop extras on the left
                if (r - left + 1 < bestLen) { bestLen = r - left + 1; bestL = left; }   // strictly shorter
                need[a[left++] - 'a']++; missing++;                // break it and look further
            }
        }
        System.out.println(bestL < 0 ? "-" : new String(a, bestL, bestLen));
    }
}
