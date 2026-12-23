import java.io.*;

public class Main {
    static void rev(char[] c, int i, int j) {
        while (i < j) { char t = c[i]; c[i++] = c[j]; c[j--] = t; }
    }

    public static void main(String[] args) throws IOException {
        char[] c = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int n = c.length;
        rev(c, 0, n - 1);
        for (int i = 0; i < n;) {
            int j = i;
            while (j < n && c[j] != ' ') j++;
            rev(c, i, j - 1);
            i = j + 1;
        }
        System.out.println(new String(c));
    }
}
